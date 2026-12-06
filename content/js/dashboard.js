/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 97.76785714285714, "KoPercent": 2.232142857142857};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7735368956743003, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.16071428571428573, 500, 1500, "see books"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/f5734233-43ce-40be-b116-d17ad2512e62"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/86fc3724-e314-478b-b0e9-2ac7c8a6e998"], "isController": false}, {"data": [0.40625, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.40625, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/7be1b4e7-c43c-441d-8d69-24f036e516fd"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.8125, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/becadef7-c46a-42cb-b834-fbdf024665ec"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6875, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.6875, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.59375, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/fffe98f5-85ba-4d55-a004-2724115fe36a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8be50c60-be6a-4eb8-a250-917f3f7058bc"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.7708333333333334, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.0625, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2b1bc244-ec54-4dea-b82f-43e1c9d1bc4d"], "isController": false}, {"data": [0.59375, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=86fc3724-e314-478b-b0e9-2ac7c8a6e998"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/142bab57-3643-44ee-be0a-10df2bf245d1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/f63e531f-ff24-4c4a-a1ab-abb2215433dd"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8297bbd9-4e9e-48ec-9f93-15ea6234cd24"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ef3f1134-11bc-40fe-aa21-3d9b39b3153c"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.2857142857142857, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=752184bf-ede2-4e57-8c36-079500c34bf2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/e4c11f24-a537-46f8-bb9b-32fef260ec22"], "isController": false}, {"data": [0.32, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b542923b-5088-481c-bf5a-75e149fd0621"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f5734233-43ce-40be-b116-d17ad2512e62"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=142bab57-3643-44ee-be0a-10df2bf245d1"], "isController": false}, {"data": [0.875, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c6684bfb-7fb7-4d43-b3eb-d9af1d6365a3"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/2b1bc244-ec54-4dea-b82f-43e1c9d1bc4d"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ef3f1134-11bc-40fe-aa21-3d9b39b3153c"], "isController": false}, {"data": [0.4732142857142857, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.32, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/1be3471c-8d67-4289-8cc2-4d14118c5e24"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.5333333333333333, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.375, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7be1b4e7-c43c-441d-8d69-24f036e516fd"], "isController": false}, {"data": [0.2916666666666667, 500, 1500, "addBook"], "isController": true}, {"data": [0.9910714285714286, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=becadef7-c46a-42cb-b834-fbdf024665ec"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8297bbd9-4e9e-48ec-9f93-15ea6234cd24"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f63e531f-ff24-4c4a-a1ab-abb2215433dd"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b542923b-5088-481c-bf5a-75e149fd0621"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/c6684bfb-7fb7-4d43-b3eb-d9af1d6365a3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e4c11f24-a537-46f8-bb9b-32fef260ec22"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/752184bf-ede2-4e57-8c36-079500c34bf2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1344, 30, 2.232142857142857, 352.6108630952387, 101, 3087, 118.0, 882.5, 1084.5, 1604.099999999998, 5.275304978569074, 754.7046737499608, 3.852602155064136], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 56, 0, 0.0, 1604.8035714285713, 1258, 2051, 1576.0, 1931.9, 1987.05, 2051.0, 0.2405188334836576, 289.42625201998237, 1.1826292251857577], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/f5734233-43ce-40be-b116-d17ad2512e62", 3, 0, 0.0, 414.3333333333333, 288, 655, 300.0, 655.0, 655.0, 655.0, 0.03949759064697053, 0.025393145028569927, 0.02532885858545962], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/86fc3724-e314-478b-b0e9-2ac7c8a6e998", 3, 0, 0.0, 348.0, 207, 620, 217.0, 620.0, 620.0, 620.0, 0.02031818274173558, 0.028010255179443416, 0.013029563802480172], "isController": false}, {"data": ["deleteBook", 16, 3, 18.75, 796.6875, 112, 3087, 605.0, 2001.300000000001, 3087.0, 3087.0, 0.09899091139694738, 0.02000481613984941, 0.0663947220056796], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 16, 3, 18.75, 796.6875, 112, 3087, 605.0, 2001.300000000001, 3087.0, 3087.0, 0.10015461368487603, 0.020239985712318394, 0.06717523497211321], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7be1b4e7-c43c-441d-8d69-24f036e516fd", 3, 0, 0.0, 566.6666666666666, 319, 773, 608.0, 773.0, 773.0, 773.0, 0.027430326969497477, 0.027510689255540927, 0.017590411500621756], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 16, 0, 0.0, 138.8125, 103, 334, 112.5, 331.9, 334.0, 334.0, 0.11199932800403198, 0.04048217898192611, 0.06328672965462206], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 16, 0, 0.0, 125.625, 104, 325, 113.5, 178.00000000000014, 325.0, 325.0, 0.1119977600447991, 0.08323271034579308, 0.05621762564748704], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 16, 0, 0.0, 240.81250000000003, 107, 609, 220.5, 424.9000000000002, 609.0, 609.0, 0.11200011200011199, 2.0865352896602896, 0.06535162785162785], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 16, 0, 0.0, 193.0, 107, 997, 111.5, 530.8000000000004, 997.0, 997.0, 0.11200168002520038, 6.327007991057366, 0.06524316614749222], "isController": false}, {"data": ["goToProfile", 16, 3, 18.75, 219.87500000000003, 110, 319, 212.0, 310.6, 319.0, 319.0, 0.09916453876093909, 0.17751445051999404, 0.06409016729367578], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 19, 0, 0.0, 124.84210526315789, 110, 334, 113.0, 123.0, 334.0, 334.0, 0.09371192952862899, 0.06964333825320963, 0.0470389958766751], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 19, 0, 0.0, 134.94736842105263, 108, 345, 112.0, 335.0, 345.0, 345.0, 0.09371239173752638, 0.03248336605046659, 0.0530311180628169], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 8, 0, 0.0, 727.875, 558, 843, 781.0, 843.0, 843.0, 843.0, 0.06913298594007898, 20.327393297557013, 0.0394274060439513], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 8, 0, 0.0, 913.5, 739, 1017, 984.5, 1017.0, 1017.0, 1017.0, 0.06897740989825832, 62.065994675806174, 0.03927131833074668], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 8, 0, 0.0, 190.5, 108, 326, 114.5, 326.0, 326.0, 326.0, 0.06950296690789988, 0.12298767191124471, 0.03848455296560472], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 15, 0, 0.0, 111.86666666666667, 104, 116, 112.0, 115.4, 116.0, 116.0, 0.06945473403467181, 0.05161626230506371, 0.034863020794747374], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 15, 0, 0.0, 141.13333333333333, 107, 338, 112.0, 336.2, 338.0, 338.0, 0.06945602044785242, 0.025539557518845735, 0.03922275529717916], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 15, 0, 0.0, 199.73333333333332, 104, 990, 113.0, 598.8000000000002, 990.0, 990.0, 0.06945537723530555, 4.183877070059639, 0.040434243700397283], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 15, 0, 0.0, 206.06666666666672, 103, 656, 113.0, 465.8000000000001, 656.0, 656.0, 0.06945569884008983, 1.3789578895885908, 0.040502258757206026], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/becadef7-c46a-42cb-b834-fbdf024665ec", 3, 0, 0.0, 439.33333333333337, 306, 698, 314.0, 698.0, 698.0, 698.0, 0.03580593184937638, 0.023439364892283824, 0.022961486244554515], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 8, 0, 0.0, 113.125, 107, 115, 114.0, 115.0, 115.0, 115.0, 0.06949934409994006, 0.05164941490239686, 0.03902551060299369], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 16, 0, 0.0, 686.5625, 104, 1040, 974.5, 1021.8000000000001, 1040.0, 1040.0, 0.08031120592295143, 45.173220055841384, 0.04290061488267035], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 19, 0, 0.0, 158.26315789473682, 106, 767, 113.0, 344.0, 767.0, 767.0, 0.093711467324291, 4.461915266646116, 0.0546682336621455], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 16, 0, 0.0, 492.9375, 109, 859, 527.0, 832.4, 859.0, 859.0, 0.08031039969482047, 14.766819852479834, 0.04297861233668127], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 19, 0, 0.0, 157.00000000000003, 103, 764, 112.0, 336.0, 764.0, 764.0, 0.09371608957285192, 1.4742269193301765, 0.0547624497509125], "isController": false}, {"data": ["deleteBooks", 16, 3, 18.75, 476.375, 112, 801, 479.0, 779.3000000000001, 801.0, 801.0, 0.10022801874263951, 0.020254819949760708, 0.06776280295484728], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/fffe98f5-85ba-4d55-a004-2724115fe36a", 1, 0, 0.0, 426.0, 426, 426, 426.0, 426.0, 426.0, 426.0, 2.347417840375587, 0.7496148767605634, 1.40065654342723], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8be50c60-be6a-4eb8-a250-917f3f7058bc", 1, 0, 0.0, 475.0, 475, 475, 475.0, 475.0, 475.0, 475.0, 2.1052631578947367, 0.6722861842105263, 1.2561677631578947], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 15, 0, 0.0, 343.6666666666667, 220, 1100, 229.0, 710.6000000000003, 1100.0, 1100.0, 0.06941809128016216, 5.636956904670449, 0.15493882964569006], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 24, 0, 0.0, 592.0833333333334, 149, 1850, 406.0, 1608.5, 1803.0, 1850.0, 0.10044236491548193, 0.061697507355310675, 0.045414858355339975], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 16, 0, 0.0, 138.62500000000003, 104, 337, 112.0, 332.1, 337.0, 337.0, 0.08030919038297445, 0.05968290418109723, 0.040311449078953975], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 16, 0, 0.0, 221.375, 107, 342, 209.5, 341.3, 342.0, 342.0, 0.08031080280686255, 0.09687882731169627, 0.04158672186361218], "isController": false}, {"data": ["login", 24, 0, 0.0, 2397.458333333333, 1193, 4198, 2270.0, 3913.5, 4128.5, 4198.0, 0.09905035472408286, 39.63274888465174, 0.20419462775638567], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 19, 0, 0.0, 126.47368421052632, 113, 328, 115.0, 119.0, 328.0, 328.0, 0.09307657262666987, 0.07535202998780206, 0.033085812925886554], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2b1bc244-ec54-4dea-b82f-43e1c9d1bc4d", 1, 0, 0.0, 725.0, 725, 725, 725.0, 725.0, 725.0, 725.0, 1.379310344827586, 0.2491918103448276, 0.950969827586207], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 16, 0, 0.0, 843.375, 219, 1154, 1088.0, 1137.9, 1154.0, 1154.0, 0.08026487408447877, 60.06208182314136, 0.16768225770041134], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=86fc3724-e314-478b-b0e9-2ac7c8a6e998", 1, 0, 0.0, 441.0, 441, 441, 441.0, 441.0, 441.0, 441.0, 2.2675736961451247, 0.4096690759637188, 1.5633857709750567], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/142bab57-3643-44ee-be0a-10df2bf245d1", 3, 0, 0.0, 304.0, 207, 431, 274.0, 431.0, 431.0, 431.0, 0.0247537006782514, 0.029258036185784774, 0.01587395518755054], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f63e531f-ff24-4c4a-a1ab-abb2215433dd", 3, 0, 0.0, 359.3333333333333, 241, 530, 307.0, 530.0, 530.0, 530.0, 0.03169304232077585, 0.031785893030699994, 0.02032398872784128], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8297bbd9-4e9e-48ec-9f93-15ea6234cd24", 3, 0, 0.0, 324.6666666666667, 223, 429, 322.0, 429.0, 429.0, 429.0, 0.06734460233012324, 0.030471678788695087, 0.04318648000987721], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ef3f1134-11bc-40fe-aa21-3d9b39b3153c", 3, 0, 0.0, 353.6666666666667, 212, 434, 415.0, 434.0, 434.0, 434.0, 0.03099045493987852, 0.025653882458369488, 0.019873436273294492], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 16, 0, 0.0, 418.31250000000006, 222, 1101, 443.0, 800.0000000000003, 1101.0, 1101.0, 0.1119092416050583, 8.530245057196113, 0.24989694295426407], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 14, 6, 42.857142857142854, 655.642857142857, 110, 1132, 877.5, 1127.5, 1132.0, 1132.0, 0.12059089538739826, 82.45304895775011, 0.18962615476549377], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=752184bf-ede2-4e57-8c36-079500c34bf2", 1, 0, 0.0, 533.0, 533, 533, 533.0, 533.0, 533.0, 533.0, 1.876172607879925, 0.3389569652908067, 1.2935330675422139], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e4c11f24-a537-46f8-bb9b-32fef260ec22", 3, 0, 0.0, 331.0, 209, 531, 253.0, 531.0, 531.0, 531.0, 0.025221317057176725, 0.025295207634492674, 0.016173826368046273], "isController": false}, {"data": ["register", 25, 9, 36.0, 798.6800000000001, 182, 1643, 749.0, 1537.2000000000003, 1637.0, 1643.0, 0.0977047207012854, 0.030441127043494234, 0.04408162203515025], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/b542923b-5088-481c-bf5a-75e149fd0621", 2, 0, 0.0, 269.0, 224, 314, 269.0, 314.0, 314.0, 314.0, 0.015395392159126773, 0.025851930485955556, 0.009569499130160343], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 19, 0, 0.0, 308.78947368421046, 224, 1103, 228.0, 461.0, 1103.0, 1103.0, 0.09365926758452749, 6.034832081872988, 0.20938064574367923], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 17, 0, 0.0, 127.6470588235294, 111, 338, 115.0, 161.99999999999983, 338.0, 338.0, 0.10135819987837016, 0.07869118056963308, 0.03602967261301439], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f5734233-43ce-40be-b116-d17ad2512e62", 1, 0, 0.0, 756.0, 756, 756, 756.0, 756.0, 756.0, 756.0, 1.3227513227513228, 0.23897362764550265, 0.911975033068783], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=142bab57-3643-44ee-be0a-10df2bf245d1", 1, 0, 0.0, 433.0, 433, 433, 433.0, 433.0, 433.0, 433.0, 2.3094688221709005, 0.417238019630485, 1.5922704965357968], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 12, 0, 0.0, 449.3333333333333, 222, 1147, 446.0, 1003.9000000000005, 1147.0, 1147.0, 0.07180383193116406, 7.2605372590831845, 0.15995752728545612], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 12, 0, 0.0, 130.3333333333333, 105, 332, 113.0, 266.9000000000002, 332.0, 332.0, 0.07518749882519532, 0.05587664707614614, 0.037740599996240624], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c6684bfb-7fb7-4d43-b3eb-d9af1d6365a3", 1, 0, 0.0, 770.0, 770, 770, 770.0, 770.0, 770.0, 770.0, 1.2987012987012987, 0.2346286525974026, 0.8953936688311688], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2b1bc244-ec54-4dea-b82f-43e1c9d1bc4d", 3, 0, 0.0, 602.3333333333333, 203, 1390, 214.0, 1390.0, 1390.0, 1390.0, 0.038501520810072, 0.024752768098923243, 0.024690102863229764], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 12, 0, 0.0, 126.83333333333333, 103, 315, 110.5, 254.4000000000002, 315.0, 315.0, 0.07529364521634374, 0.020146932411404476, 0.04294090703744604], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 12, 0, 0.0, 201.41666666666669, 106, 340, 113.5, 337.6, 340.0, 340.0, 0.07518796992481203, 0.020265507518796994, 0.04420230263157895], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 12, 0, 0.0, 166.08333333333331, 105, 333, 112.5, 332.7, 333.0, 333.0, 0.07529506252627484, 0.020294372321535015, 0.044338791702484115], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 3, 3, 100.0, 113.66666666666667, 112, 115, 114.0, 115.0, 115.0, 115.0, 0.06899247981969966, 0.020347391509325484, 0.04264867160729481], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ef3f1134-11bc-40fe-aa21-3d9b39b3153c", 1, 0, 0.0, 459.0, 459, 459, 459.0, 459.0, 459.0, 459.0, 2.1786492374727673, 0.3936036220043573, 1.502076525054466], "isController": false}, {"data": ["https://demoqa.com/books", 56, 0, 0.0, 1043.6250000000007, 821, 1581, 899.0, 1463.3, 1530.25, 1581.0, 0.2393980848153215, 286.4033376795486, 0.472717702633379], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 25, 9, 36.0, 798.6800000000001, 182, 1643, 749.0, 1537.2000000000003, 1637.0, 1643.0, 0.09838452608173787, 0.030652928907341455, 0.04438833110328408], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 9, 0, 0.0, 137.11111111111111, 102, 345, 112.0, 345.0, 345.0, 345.0, 0.040817437209175765, 0.011001574872785655, 0.02403604945032518], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 9, 0, 0.0, 110.11111111111111, 101, 115, 112.0, 115.0, 115.0, 115.0, 0.04081780744879633, 0.011001674663933385, 0.02399640633220253], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1be3471c-8d67-4289-8cc2-4d14118c5e24", 1, 0, 0.0, 860.0, 860, 860, 860.0, 860.0, 860.0, 860.0, 1.1627906976744187, 0.37132085755813954, 0.6938135901162791], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 17, 0, 0.0, 265.8235294117647, 109, 980, 113.0, 978.4, 980.0, 980.0, 0.0957897583844212, 10.162991820540704, 0.055345438294491525], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 17, 0, 0.0, 201.11764705882354, 101, 751, 112.0, 599.7999999999998, 751.0, 751.0, 0.0957897583844212, 3.336353762847097, 0.05543898298041381], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 9, 0, 0.0, 110.00000000000001, 104, 116, 111.0, 116.0, 116.0, 116.0, 0.040817437209175765, 0.010921853315736483, 0.02327869465835805], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 17, 0, 0.0, 111.76470588235294, 103, 115, 112.0, 115.0, 115.0, 115.0, 0.09591243758639172, 0.07127867676098056, 0.04814354777285678], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 9, 0, 0.0, 110.88888888888889, 103, 115, 112.0, 115.0, 115.0, 115.0, 0.04081762232814647, 0.03033419003097604, 0.0204885330826829], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 17, 0, 0.0, 122.58823529411764, 102, 311, 112.0, 156.59999999999985, 311.0, 311.0, 0.09590973201692525, 0.0426106311706629, 0.05375088152327222], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 9, 0, 0.0, 116.33333333333333, 112, 124, 116.0, 124.0, 124.0, 124.0, 0.04217708753151566, 0.033197981006251584, 0.014992636583468456], "isController": false}, {"data": ["deleteAccount", 15, 3, 20.0, 535.2, 111, 1390, 530.0, 1019.8000000000002, 1390.0, 1390.0, 0.09672614249695313, 0.019156310252326263, 0.06581911727722357], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 24, 0, 0.0, 1218.875, 790, 2686, 961.0, 2056.5, 2542.0, 2686.0, 0.10109306880646995, 0.05232356100334871, 0.04649886270297593], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 9, 0, 0.0, 251.2222222222222, 218, 458, 230.0, 458.0, 458.0, 458.0, 0.040796159721498214, 0.06322607956837663, 0.09175151937364295], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7be1b4e7-c43c-441d-8d69-24f036e516fd", 1, 0, 0.0, 548.0, 548, 548, 548.0, 548.0, 548.0, 548.0, 1.8248175182481752, 0.3296789461678832, 1.2581261405109487], "isController": false}, {"data": ["addBook", 60, 9, 15.0, 1093.5499999999997, 572, 3423, 910.0, 1643.9, 1836.6499999999994, 3423.0, 0.26610252930454104, 85.9457464065071, 0.9664883710422792], "isController": true}, {"data": ["https://demoqa.com/books-0", 56, 0, 0.0, 194.16071428571428, 101, 552, 114.0, 451.0, 458.15, 552.0, 0.24020211292072902, 0.17850957805925272, 0.11611332607007896], "isController": false}, {"data": ["https://demoqa.com/books-3", 56, 0, 0.0, 633.9285714285713, 506, 917, 559.5, 858.3000000000001, 905.0, 917.0, 0.24013104294057616, 70.60649972556453, 0.12076903038515305], "isController": false}, {"data": ["https://demoqa.com/books-1", 56, 0, 0.0, 171.91071428571428, 103, 416, 114.0, 339.6, 347.45, 416.0, 0.2405890995952948, 0.42572993014323646, 0.11700524570161797], "isController": false}, {"data": ["https://demoqa.com/books-2", 56, 0, 0.0, 842.6607142857141, 703, 1102, 780.0, 1011.0, 1070.55, 1102.0, 0.23988930821920743, 215.85282121606744, 0.12041318791471935], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 12, 0, 0.0, 114.25, 108, 118, 115.0, 117.7, 118.0, 118.0, 0.07428224778081784, 0.055494062062818025, 0.026405017765837594], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 176, 9, 5.113636363636363, 186.3636363636364, 104, 2101, 116.0, 314.6, 355.2500000000001, 1992.4299999999985, 0.7304116865869854, 1.5858522291044157, 0.35137363955635786], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 12, 0, 0.0, 132.25000000000003, 109, 323, 115.0, 261.8000000000002, 323.0, 323.0, 0.077780658542909, 0.06023443576613949, 0.027648593466424683], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 16, 0, 0.0, 130.4375, 105, 309, 115.0, 200.5000000000001, 309.0, 309.0, 0.11662657628107005, 0.09464520008746993, 0.04145710328741162], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=becadef7-c46a-42cb-b834-fbdf024665ec", 1, 0, 0.0, 687.0, 687, 687, 687.0, 687.0, 687.0, 687.0, 1.455604075691412, 0.262975345705968, 1.0035707787481805], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8297bbd9-4e9e-48ec-9f93-15ea6234cd24", 1, 0, 0.0, 203.0, 203, 203, 203.0, 203.0, 203.0, 203.0, 4.926108374384237, 0.889970751231527, 3.3963208128078817], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 12, 0, 0.0, 353.0, 217, 666, 331.5, 602.4000000000002, 666.0, 666.0, 0.07503141940687663, 0.11628404550655587, 0.1687474207949579], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 17, 0, 0.0, 391.5882352941176, 217, 1095, 229.0, 1093.4, 1095.0, 1095.0, 0.0957336577014912, 13.605117711923347, 0.21242555124284815], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 15, 0, 0.0, 129.4, 110, 345, 114.0, 208.20000000000007, 345.0, 345.0, 0.0726747707110984, 0.06025476595090092, 0.025833609901210763], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 16, 0, 0.0, 117.37500000000001, 110, 147, 115.0, 137.9, 147.0, 147.0, 0.07683811170340489, 0.05965458867598329, 0.027313547519569707], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f63e531f-ff24-4c4a-a1ab-abb2215433dd", 1, 0, 0.0, 426.0, 426, 426, 426.0, 426.0, 426.0, 426.0, 2.347417840375587, 0.42409404342723006, 1.6184345657276995], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b542923b-5088-481c-bf5a-75e149fd0621", 1, 0, 0.0, 499.0, 499, 499, 499.0, 499.0, 499.0, 499.0, 2.004008016032064, 0.36205222945891785, 1.3816695891783568], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c6684bfb-7fb7-4d43-b3eb-d9af1d6365a3", 3, 0, 0.0, 352.3333333333333, 212, 455, 390.0, 455.0, 455.0, 455.0, 0.03778385118200481, 0.03149884208239399, 0.02422987852491845], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e4c11f24-a537-46f8-bb9b-32fef260ec22", 1, 0, 0.0, 801.0, 801, 801, 801.0, 801.0, 801.0, 801.0, 1.2484394506866416, 0.2255481429463171, 0.8607404806491885], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 12, 0, 0.0, 147.58333333333334, 105, 335, 112.5, 332.3, 335.0, 335.0, 0.07185284537267676, 0.053398452469342786, 0.03606676027495689], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/752184bf-ede2-4e57-8c36-079500c34bf2", 3, 0, 0.0, 319.0, 209, 534, 214.0, 534.0, 534.0, 534.0, 0.04734997948167556, 0.030441474438902744, 0.03036440741500679], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 12, 0, 0.0, 186.75, 104, 396, 113.5, 376.80000000000007, 396.0, 396.0, 0.07185112447009795, 0.028218874242569397, 0.04047473010921371], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 12, 0, 0.0, 245.5, 106, 1042, 113.0, 832.6000000000008, 1042.0, 1042.0, 0.07185069425733326, 5.405367256216582, 0.041725793800482594], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 12, 0, 0.0, 254.66666666666666, 110, 509, 321.5, 458.9000000000002, 509.0, 509.0, 0.07185112447009795, 1.7783036361159676, 0.04179621075132326], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 9, 30.0, 0.6696428571428571], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 3, 10.0, 0.22321428571428573], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 3, 10.0, 0.22321428571428573], "isController": false}, {"data": ["401/Unauthorized", 15, 50.0, 1.1160714285714286], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1344, 30, "401/Unauthorized", 15, "406/Not Acceptable", 9, "Test failed: code expected to contain /200/", 3, "Test failed: code expected to contain /204/", 3, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 16, 3, "401/Unauthorized", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 14, 6, "Test failed: code expected to contain /200/", 3, "Test failed: code expected to contain /204/", 3, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 3, 3, "401/Unauthorized", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 25, 9, "406/Not Acceptable", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 176, 9, "401/Unauthorized", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
