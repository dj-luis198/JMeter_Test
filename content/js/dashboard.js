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

    var data = {"OkPercent": 97.54646840148699, "KoPercent": 2.453531598513011};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8019169329073482, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/af650356-85e4-419d-829b-f5b23fcb9e2f"], "isController": false}, {"data": [0.49107142857142855, 500, 1500, "see books"], "isController": true}, {"data": [0.39285714285714285, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.39285714285714285, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/ea5ffb33-afcf-4c99-972c-7a2e07007f80"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/db64e3d0-417a-473d-bc97-07a92fe41ae2"], "isController": false}, {"data": [0.6785714285714286, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/8b3b2dda-bb03-4103-b8ef-4185d44aa621"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2ddc1f42-19ec-4baa-a488-2332b2043386"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/Account/v1/User/e0e51c88-8d12-43c1-915d-b12f1df3ec05"], "isController": false}, {"data": [0.6875, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.78125, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.4642857142857143, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=0c71104e-5c27-4168-bcb7-71c1c1bc603a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=99bbdcba-29dc-4779-855a-44bb116745e6"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8181818181818182, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=052e6305-761b-406b-bd44-a3372126abfd"], "isController": false}, {"data": [0.06818181818181818, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/c4823ad2-af97-4e83-ba01-ca5c7fa3f840"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ff2bb2a9-2d65-4baa-8f75-8b08a93cb874"], "isController": false}, {"data": [0.6875, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.25, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.32608695652173914, 500, 1500, "register"], "isController": true}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.32608695652173914, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8b3b2dda-bb03-4103-b8ef-4185d44aa621"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=db64e3d0-417a-473d-bc97-07a92fe41ae2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ea5ffb33-afcf-4c99-972c-7a2e07007f80"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.42857142857142855, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.4090909090909091, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/2ddc1f42-19ec-4baa-a488-2332b2043386"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/99bbdcba-29dc-4779-855a-44bb116745e6"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/036f780c-c400-4774-9a35-d5c838bf47c5"], "isController": false}, {"data": [0.3412698412698413, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=af650356-85e4-419d-829b-f5b23fcb9e2f"], "isController": false}, {"data": [0.8214285714285714, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e0e51c88-8d12-43c1-915d-b12f1df3ec05"], "isController": false}, {"data": [0.8983516483516484, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/0c71104e-5c27-4168-bcb7-71c1c1bc603a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/186fb128-aff8-40dd-9698-c87203af6d03"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/052e6305-761b-406b-bd44-a3372126abfd"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ff2bb2a9-2d65-4baa-8f75-8b08a93cb874"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/42a2de0f-cced-4b01-897e-8a674f3b27dc"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c4823ad2-af97-4e83-ba01-ca5c7fa3f840"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/84ef66ce-c792-40e5-80cb-2baae0001ba2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/1643cd55-4b05-4288-80f9-66b5b7e4ed35"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1345, 33, 2.453531598513011, 285.79479553903354, 77, 4977, 87.0, 650.4000000000005, 889.1000000000001, 1745.3199999999997, 5.235255651740674, 720.5110221958298, 3.8275014584273994], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["https://demoqa.com/Account/v1/User/af650356-85e4-419d-829b-f5b23fcb9e2f", 3, 0, 0.0, 353.0, 173, 694, 192.0, 694.0, 694.0, 694.0, 0.0264096130991681, 0.026486985012544567, 0.016935852150182666], "isController": false}, {"data": ["see books", 56, 0, 0.0, 1179.1607142857144, 951, 1524, 1160.0, 1389.6, 1453.3, 1524.0, 0.25127093737520584, 302.36408513822147, 1.235497236019689], "isController": true}, {"data": ["deleteBook", 14, 3, 21.428571428571427, 800.1428571428571, 83, 3542, 643.0, 2351.0, 3542.0, 3542.0, 0.06722204883201689, 0.013790460771132933, 0.045000697728855066], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 3, 21.428571428571427, 800.1428571428571, 83, 3542, 643.0, 2351.0, 3542.0, 3542.0, 0.06702573309395571, 0.013750187013764213, 0.04486927737881508], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ea5ffb33-afcf-4c99-972c-7a2e07007f80", 3, 0, 0.0, 817.3333333333334, 180, 1271, 1001.0, 1271.0, 1271.0, 1271.0, 0.026151083526560783, 0.026227698029080003, 0.016770063329207274], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 16, 0, 0.0, 100.5625, 78, 240, 81.0, 235.1, 240.0, 240.0, 0.09778277556408438, 0.02616453174273352, 0.055766739188891884], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 16, 0, 0.0, 82.25000000000001, 80, 88, 82.0, 85.2, 88.0, 88.0, 0.09777978769563597, 0.07266642425427633, 0.04908086999566102], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 16, 0, 0.0, 117.37500000000003, 78, 323, 81.0, 265.6000000000001, 323.0, 323.0, 0.09778217797578669, 0.026355352657536257, 0.057580716132225956], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 16, 0, 0.0, 80.6875, 79, 86, 80.0, 84.6, 86.0, 86.0, 0.09778277556408438, 0.02635551372625712, 0.0574855770406043], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/db64e3d0-417a-473d-bc97-07a92fe41ae2", 3, 0, 0.0, 1006.6666666666666, 206, 2563, 251.0, 2563.0, 2563.0, 2563.0, 0.025533001404315078, 0.02560780511936678, 0.016373702072428612], "isController": false}, {"data": ["goToProfile", 14, 3, 21.428571428571427, 425.5, 80, 2669, 199.0, 1886.0, 2669.0, 2669.0, 0.06681206244064464, 0.11764813785237398, 0.04317897311053101], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 18, 0, 0.0, 91.88888888888889, 79, 235, 82.0, 129.70000000000016, 235.0, 235.0, 0.08696996637161301, 0.0646329535242163, 0.04365484640137606], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 18, 0, 0.0, 107.6111111111111, 77, 239, 81.0, 239.0, 239.0, 239.0, 0.08690488260598775, 0.030505348874823174, 0.049157460180665594], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 6, 0, 0.0, 473.8333333333333, 395, 551, 474.0, 551.0, 551.0, 551.0, 0.1388053486327673, 40.813381269374915, 0.0791624253921251], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 6, 0, 0.0, 615.5, 540, 793, 554.5, 793.0, 793.0, 793.0, 0.13834766768890222, 124.48547457573382, 0.0787662990845996], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 6, 0, 0.0, 162.5, 79, 243, 164.0, 243.0, 243.0, 243.0, 0.13932104212139507, 0.24653293781637486, 0.07714358484651465], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8b3b2dda-bb03-4103-b8ef-4185d44aa621", 3, 0, 0.0, 628.3333333333334, 267, 1103, 515.0, 1103.0, 1103.0, 1103.0, 0.025587663334584287, 0.025662627192009825, 0.01640875545870151], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 18, 0, 0.0, 108.1111111111111, 79, 248, 81.0, 240.8, 248.0, 248.0, 0.09696656269696333, 0.07206206466053623, 0.04867266916624917], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 18, 0, 0.0, 107.00000000000001, 77, 242, 81.0, 239.3, 242.0, 242.0, 0.09696812980800311, 0.0340377495582563, 0.05484970276574655], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 18, 0, 0.0, 132.49999999999997, 80, 539, 81.0, 271.70000000000044, 539.0, 539.0, 0.09696760743202841, 4.871996234761271, 0.05654339435109816], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2ddc1f42-19ec-4baa-a488-2332b2043386", 1, 0, 0.0, 490.0, 490, 490, 490.0, 490.0, 490.0, 490.0, 2.0408163265306123, 0.3687021683673469, 1.407047193877551], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 18, 0, 0.0, 141.7222222222222, 79, 536, 81.0, 273.2000000000004, 536.0, 536.0, 0.09696812980800311, 1.608675600529015, 0.05663839439631953], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 6, 0, 0.0, 81.33333333333333, 80, 83, 81.0, 83.0, 83.0, 83.0, 0.13982754602656722, 0.10391480715450944, 0.0785164443020275], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e0e51c88-8d12-43c1-915d-b12f1df3ec05", 3, 0, 0.0, 2319.6666666666665, 1749, 2669, 2541.0, 2669.0, 2669.0, 2669.0, 0.020309379548454794, 0.024004999069153436, 0.013023918525539045], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 16, 0, 0.0, 449.5625, 78, 792, 550.5, 739.5, 792.0, 792.0, 0.07583836947505629, 42.6573516560019, 0.04051131650669511], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 18, 0, 0.0, 147.88888888888889, 79, 797, 81.0, 296.6000000000008, 797.0, 797.0, 0.08697206747099723, 4.36978488455666, 0.050714831878161795], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 16, 0, 0.0, 363.0000000000001, 79, 629, 397.5, 580.7, 629.0, 629.0, 0.07583872894290292, 13.944605585285391, 0.040585569785850394], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 18, 0, 0.0, 125.0, 79, 539, 80.5, 269.90000000000043, 539.0, 539.0, 0.08697164724299879, 1.4428366014137723, 0.050799520085618756], "isController": false}, {"data": ["deleteBooks", 14, 3, 21.428571428571427, 1097.7857142857142, 83, 4977, 465.5, 4820.0, 4977.0, 4977.0, 0.06729054615891143, 0.013804512852494316, 0.04536573162847928], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=0c71104e-5c27-4168-bcb7-71c1c1bc603a", 1, 0, 0.0, 431.0, 431, 431, 431.0, 431.0, 431.0, 431.0, 2.320185614849188, 0.41917415893271465, 1.599659222737819], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=99bbdcba-29dc-4779-855a-44bb116745e6", 1, 0, 0.0, 420.0, 420, 420, 420.0, 420.0, 420.0, 420.0, 2.3809523809523814, 0.43015252976190477, 1.6415550595238095], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 18, 0, 0.0, 259.7777777777778, 161, 621, 164.0, 505.8000000000002, 621.0, 621.0, 0.09692322603573236, 6.583748860815555, 0.21660490054600084], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 22, 0, 0.0, 442.1818181818182, 91, 952, 390.5, 880.9999999999999, 945.3999999999999, 952.0, 0.0942672648353108, 0.05790440388809619, 0.042622796502684475], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 16, 0, 0.0, 92.62500000000001, 78, 242, 81.5, 143.3000000000001, 242.0, 242.0, 0.07589628772282676, 0.056403393512764806, 0.03809637879837203], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 16, 0, 0.0, 150.9375, 80, 243, 81.5, 243.0, 243.0, 243.0, 0.0758952076919793, 0.09155230009913812, 0.039300228397140646], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=052e6305-761b-406b-bd44-a3372126abfd", 1, 0, 0.0, 555.0, 555, 555, 555.0, 555.0, 555.0, 555.0, 1.8018018018018018, 0.3255208333333333, 1.2422578828828827], "isController": false}, {"data": ["login", 22, 0, 0.0, 2227.6363636363635, 1160, 4295, 2114.5, 3469.4, 4177.0999999999985, 4295.0, 0.09361662290798763, 30.672617151097228, 0.18358465761847823], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 18, 0, 0.0, 93.94444444444444, 81, 283, 83.0, 104.80000000000028, 283.0, 283.0, 0.09014287645918781, 0.07297699666471358, 0.03204297561635192], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c4823ad2-af97-4e83-ba01-ca5c7fa3f840", 3, 0, 0.0, 432.66666666666663, 172, 923, 203.0, 923.0, 923.0, 923.0, 0.03721807309629556, 0.031027176171749004, 0.023867058593653078], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ff2bb2a9-2d65-4baa-8f75-8b08a93cb874", 3, 0, 0.0, 338.3333333333333, 212, 490, 313.0, 490.0, 490.0, 490.0, 0.10267291830658135, 0.04645682175981382, 0.0658416826380095], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 16, 0, 0.0, 549.8125, 163, 875, 640.0, 820.4000000000001, 875.0, 875.0, 0.07580962308403023, 56.72822435206463, 0.15837474236573404], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 16, 0, 0.0, 220.75, 161, 407, 167.5, 348.20000000000005, 407.0, 407.0, 0.09773140965341999, 0.15146459679685306, 0.2198002308904553], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 12, 6, 50.0, 389.41666666666663, 80, 874, 352.0, 849.7, 874.0, 874.0, 0.1331764810334495, 79.68050303253946, 0.19426989115597187], "isController": false}, {"data": ["register", 23, 7, 30.434782608695652, 828.8695652173914, 174, 1768, 754.0, 1628.6000000000004, 1757.3999999999999, 1768.0, 0.0932953121133822, 0.029249854986634433, 0.04209222089490486], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 18, 0, 0.0, 268.05555555555554, 161, 877, 177.0, 517.0000000000006, 877.0, 877.0, 0.08686965208704339, 5.900835087316065, 0.19413708272403926], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 14, 0, 0.0, 84.14285714285715, 82, 89, 83.5, 88.5, 89.0, 89.0, 0.1064638783269962, 0.08265506178707224, 0.03784458174904943], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 17, 0, 0.0, 303.05882352941177, 161, 953, 169.0, 703.3999999999997, 953.0, 953.0, 0.112911046021214, 16.046269504137857, 0.2505408418348709], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 15, 0, 0.0, 91.93333333333334, 79, 239, 82.0, 146.00000000000006, 239.0, 239.0, 0.07078810759792355, 0.05260717761915998, 0.03553231182161397], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 15, 0, 0.0, 91.2, 79, 239, 80.0, 146.60000000000005, 239.0, 239.0, 0.0707894438781289, 0.018941706662702458, 0.040372104711745384], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 15, 0, 0.0, 91.40000000000002, 78, 241, 81.0, 146.20000000000005, 241.0, 241.0, 0.07078910980334785, 0.019079877251683603, 0.0416162540054838], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 15, 0, 0.0, 101.26666666666667, 78, 241, 80.0, 238.6, 241.0, 241.0, 0.07078910980334785, 0.019079877251683603, 0.04168538399552613], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 3, 3, 100.0, 83.66666666666667, 83, 84, 84.0, 84.0, 84.0, 84.0, 0.11793843613633684, 0.03478262471989621, 0.07290530280693477], "isController": false}, {"data": ["https://demoqa.com/books", 56, 0, 0.0, 769.7857142857144, 619, 1186, 640.0, 1055.1000000000001, 1118.45, 1186.0, 0.23875608081893335, 285.6352777031665, 0.47144999552332345], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 7, 30.434782608695652, 828.8695652173914, 174, 1768, 754.0, 1628.6000000000004, 1757.3999999999999, 1768.0, 0.08952481783645762, 0.028067733309460052, 0.04039107992230803], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 5, 0, 0.0, 111.8, 80, 232, 83.0, 232.0, 232.0, 232.0, 0.021530935648339532, 0.005803259998966515, 0.01267886151948119], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 5, 0, 0.0, 111.8, 80, 233, 82.0, 233.0, 233.0, 233.0, 0.02153075021746058, 0.005803210019549921, 0.012657726202061785], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8b3b2dda-bb03-4103-b8ef-4185d44aa621", 1, 0, 0.0, 782.0, 782, 782, 782.0, 782.0, 782.0, 782.0, 1.278772378516624, 0.23102821291560102, 0.8816536125319693], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 14, 0, 0.0, 171.14285714285714, 79, 717, 81.0, 479.0, 717.0, 717.0, 0.10463534581981794, 6.751264324298569, 0.06087184599171886], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 14, 0, 0.0, 148.07142857142856, 77, 397, 81.0, 319.5, 397.0, 397.0, 0.10451270949199358, 2.2211721053712066, 0.06090256522712851], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=db64e3d0-417a-473d-bc97-07a92fe41ae2", 1, 0, 0.0, 4977.0, 4977, 4977, 4977.0, 4977.0, 4977.0, 4977.0, 0.20092425155716295, 0.036299791541089005, 0.1385278531243721], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 5, 0, 0.0, 144.0, 80, 240, 82.0, 240.0, 240.0, 240.0, 0.021531028364976768, 0.005761232199222299, 0.012279414614400812], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 14, 0, 0.0, 115.07142857142857, 79, 241, 81.5, 240.5, 241.0, 241.0, 0.10463378176382661, 0.0777600663303438, 0.05252125373692077], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ea5ffb33-afcf-4c99-972c-7a2e07007f80", 1, 0, 0.0, 536.0, 536, 536, 536.0, 536.0, 536.0, 536.0, 1.8656716417910448, 0.3370598180970149, 1.2862931436567164], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 5, 0, 0.0, 147.2, 83, 241, 88.0, 241.0, 241.0, 241.0, 0.021530564789775566, 0.016000741997089066, 0.010807334279242813], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 14, 0, 0.0, 114.21428571428572, 79, 240, 81.0, 238.5, 240.0, 240.0, 0.10451270949199358, 0.039177685603374264, 0.058977945018849606], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 5, 0, 0.0, 83.0, 82, 84, 83.0, 84.0, 84.0, 84.0, 0.02219332158566844, 0.017468571482469494, 0.007889032282405579], "isController": false}, {"data": ["deleteAccount", 14, 3, 21.428571428571427, 802.9999999999998, 81, 2563, 539.5, 2552.0, 2563.0, 2563.0, 0.06897435139475992, 0.013745795335855824, 0.04693392842186684], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 22, 0, 0.0, 1240.7727272727273, 817, 3683, 1018.5, 2199.7999999999993, 3498.949999999997, 3683.0, 0.0940910801656003, 0.04869948485133609, 0.04327822144335717], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 5, 0, 0.0, 293.4, 167, 482, 171.0, 482.0, 482.0, 482.0, 0.021522872356453202, 0.03335624846649534, 0.04840544437198411], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2ddc1f42-19ec-4baa-a488-2332b2043386", 3, 0, 0.0, 799.0, 212, 1741, 444.0, 1741.0, 1741.0, 1741.0, 0.029149703158856167, 0.029235102679829376, 0.01869300625746961], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/99bbdcba-29dc-4779-855a-44bb116745e6", 3, 0, 0.0, 407.0, 174, 832, 215.0, 832.0, 832.0, 832.0, 0.0486752226891438, 0.031293478128599936, 0.031214254133337657], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/036f780c-c400-4774-9a35-d5c838bf47c5", 1, 0, 0.0, 189.0, 189, 189, 189.0, 189.0, 189.0, 189.0, 5.291005291005291, 1.6896081349206349, 3.1570353835978837], "isController": false}, {"data": ["addBook", 63, 14, 22.22222222222222, 907.0317460317458, 407, 4360, 680.0, 1718.4000000000008, 2615.3999999999987, 4360.0, 0.288084285230879, 83.19009350878657, 1.0479494572126244], "isController": true}, {"data": ["https://demoqa.com/books-0", 56, 0, 0.0, 152.7321428571428, 80, 352, 83.0, 324.3, 326.05, 352.0, 0.2393213530203637, 0.1778550289536101, 0.11568756811042971], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=af650356-85e4-419d-829b-f5b23fcb9e2f", 1, 0, 0.0, 441.0, 441, 441, 441.0, 441.0, 441.0, 441.0, 2.2675736961451247, 0.4096690759637188, 1.5633857709750567], "isController": false}, {"data": ["https://demoqa.com/books-3", 56, 0, 0.0, 462.7857142857142, 384, 645, 400.5, 573.7000000000002, 619.3, 645.0, 0.23929987693149185, 70.36210932158485, 0.12035101232394367], "isController": false}, {"data": ["https://demoqa.com/books-1", 56, 0, 0.0, 116.69642857142857, 79, 334, 82.0, 243.9, 258.2499999999999, 334.0, 0.23961934755074796, 0.4240139235956594, 0.1165336280080786], "isController": false}, {"data": ["https://demoqa.com/books-2", 56, 0, 0.0, 611.9285714285713, 539, 813, 555.0, 755.4000000000002, 797.9, 813.0, 0.23913637605903254, 215.17533153482853, 0.12003525126400656], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 17, 0, 0.0, 102.35294117647061, 82, 244, 83.0, 241.6, 244.0, 244.0, 0.11176563403986746, 0.08349678714892442, 0.03972919022510913], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e0e51c88-8d12-43c1-915d-b12f1df3ec05", 1, 0, 0.0, 4663.0, 4663, 4663, 4663.0, 4663.0, 4663.0, 4663.0, 0.2144542140253056, 0.03874416952605619, 0.14785612802916576], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 182, 14, 7.6923076923076925, 182.24175824175842, 80, 3863, 84.0, 246.2000000000001, 348.3499999999999, 2829.6499999999846, 0.7333032490974729, 1.5455721087404106, 0.3539543289570171], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 15, 0, 0.0, 94.26666666666668, 81, 240, 83.0, 150.60000000000005, 240.0, 240.0, 0.0699010666902777, 0.05413236902870138, 0.02484764480005965], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/0c71104e-5c27-4168-bcb7-71c1c1bc603a", 3, 0, 0.0, 332.6666666666667, 282, 431, 285.0, 431.0, 431.0, 431.0, 0.028493275586961478, 0.02375367147728136, 0.018272054982524124], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 16, 0, 0.0, 106.4375, 81, 284, 84.0, 257.40000000000003, 284.0, 284.0, 0.09927097874980612, 0.0805607259190321, 0.035287730727470136], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/186fb128-aff8-40dd-9698-c87203af6d03", 1, 0, 0.0, 311.0, 311, 311, 311.0, 311.0, 311.0, 311.0, 3.215434083601286, 1.02680365755627, 1.9185842041800643], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 15, 0, 0.0, 195.33333333333334, 160, 481, 164.0, 383.80000000000007, 481.0, 481.0, 0.07076105877413541, 0.10966582058061808, 0.15914327964534558], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/052e6305-761b-406b-bd44-a3372126abfd", 3, 0, 0.0, 329.3333333333333, 211, 564, 213.0, 564.0, 564.0, 564.0, 0.03179683939416422, 0.026197200685751834, 0.020390551304200363], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 14, 0, 0.0, 298.8571428571429, 160, 957, 164.5, 718.5, 957.0, 957.0, 0.10444877160783962, 9.075815761226377, 0.23299886411960877], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ff2bb2a9-2d65-4baa-8f75-8b08a93cb874", 1, 0, 0.0, 185.0, 185, 185, 185.0, 185.0, 185.0, 185.0, 5.405405405405405, 0.9765625, 3.7267736486486487], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 18, 0, 0.0, 101.94444444444444, 81, 244, 84.0, 240.4, 244.0, 244.0, 0.09573907909643585, 0.07937742007116605, 0.03403225077256118], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 16, 0, 0.0, 85.0625, 82, 96, 83.0, 95.3, 96.0, 96.0, 0.07598567669994206, 0.0589927861098183, 0.027010533514432528], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/42a2de0f-cced-4b01-897e-8a674f3b27dc", 1, 0, 0.0, 185.0, 185, 185, 185.0, 185.0, 185.0, 185.0, 5.405405405405405, 1.7261402027027026, 3.2252956081081083], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c4823ad2-af97-4e83-ba01-ca5c7fa3f840", 1, 0, 0.0, 1638.0, 1638, 1638, 1638.0, 1638.0, 1638.0, 1638.0, 0.6105006105006106, 0.11029552045177046, 0.42091155372405376], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/84ef66ce-c792-40e5-80cb-2baae0001ba2", 1, 0, 0.0, 174.0, 174, 174, 174.0, 174.0, 174.0, 174.0, 5.747126436781609, 1.8352640086206897, 3.429193606321839], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1643cd55-4b05-4288-80f9-66b5b7e4ed35", 1, 0, 0.0, 358.0, 358, 358, 358.0, 358.0, 358.0, 358.0, 2.793296089385475, 0.8919998254189945, 1.6667030377094973], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 17, 0, 0.0, 99.58823529411765, 79, 238, 82.0, 234.0, 238.0, 238.0, 0.11297257424624034, 0.08395715722791884, 0.056706936682194856], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 17, 0, 0.0, 127.47058823529412, 77, 242, 81.0, 241.2, 242.0, 242.0, 0.11297257424624034, 0.050191284996577594, 0.06331344406860757], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 17, 0, 0.0, 173.11764705882354, 77, 714, 81.0, 584.3999999999999, 714.0, 714.0, 0.11297407577237717, 11.986193799550762, 0.0652741988808921], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 17, 0, 0.0, 182.8823529411765, 79, 558, 82.0, 425.9999999999999, 558.0, 558.0, 0.11297332500431956, 3.934856756469384, 0.06538409061457488], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 7, 21.21212121212121, 0.5204460966542751], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 3, 9.090909090909092, 0.22304832713754646], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 3, 9.090909090909092, 0.22304832713754646], "isController": false}, {"data": ["401/Unauthorized", 20, 60.60606060606061, 1.486988847583643], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1345, 33, "401/Unauthorized", 20, "406/Not Acceptable", 7, "Test failed: code expected to contain /200/", 3, "Test failed: code expected to contain /204/", 3, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 3, "401/Unauthorized", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 12, 6, "Test failed: code expected to contain /200/", 3, "Test failed: code expected to contain /204/", 3, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 3, 3, "401/Unauthorized", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 7, "406/Not Acceptable", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 182, 14, "401/Unauthorized", 14, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
