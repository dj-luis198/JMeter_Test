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

    var data = {"OkPercent": 98.64559819413093, "KoPercent": 1.3544018058690745};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7483829236739974, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/9fc7333b-8e65-4dfb-82c7-9d60231955ec"], "isController": false}, {"data": [0.4642857142857143, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.4642857142857143, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a26f863a-8127-4295-a2a2-8b507b9cbbc5"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.8571428571428571, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.25, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.375, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=aff099dd-96b1-4c2d-aee2-63c4de3ba518"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.65625, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.65625, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.5714285714285714, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/9ee92291-97a8-49c2-ad07-4db4c972570b"], "isController": false}, {"data": [0.7083333333333334, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=96607798-dfb9-4675-8585-047391d17e21"], "isController": false}, {"data": [0.7619047619047619, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.047619047619047616, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/3324cab6-4602-4dba-aec6-4e00ff25046c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8e62a346-a362-4202-9d72-ff68634e2370"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/ad08ddba-4166-4d51-be94-faf909ada2f9"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e414f7c6-0607-4b70-92d1-f0d44c59456b"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=118db8c5-d50e-40f0-bacc-d4410472ea6c"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b12b01fd-69bf-4b0d-b3e6-e463a7d8c1db"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8741df47-cd22-4f27-b742-bdcf0c2dd797"], "isController": false}, {"data": [0.7352941176470589, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.125, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=bbc5aa79-1461-478b-9f2c-8dd2f74eaa3e"], "isController": false}, {"data": [0.32608695652173914, 500, 1500, "register"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/bbc5aa79-1461-478b-9f2c-8dd2f74eaa3e"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/8741df47-cd22-4f27-b742-bdcf0c2dd797"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/96607798-dfb9-4675-8585-047391d17e21"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.2807017543859649, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.32608695652173914, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9fc7333b-8e65-4dfb-82c7-9d60231955ec"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ad08ddba-4166-4d51-be94-faf909ada2f9"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.6153846153846154, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.42857142857142855, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.7777777777777778, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/a26f863a-8127-4295-a2a2-8b507b9cbbc5"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/aff099dd-96b1-4c2d-aee2-63c4de3ba518"], "isController": false}, {"data": [0.3114754098360656, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/c09d47fb-4783-489d-a854-9b0dddefde3c"], "isController": false}, {"data": [0.9035087719298246, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.47368421052631576, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [0.9912280701754386, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.43859649122807015, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9553072625698324, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b12b01fd-69bf-4b0d-b3e6-e463a7d8c1db"], "isController": false}, {"data": [0.8666666666666667, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.7894736842105263, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/06495723-6fce-421d-a235-c5b82bda6699"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3324cab6-4602-4dba-aec6-4e00ff25046c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/a0551db8-0b49-429c-9121-0b5648e3c5aa"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8e62a346-a362-4202-9d72-ff68634e2370"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/74d2aca5-cae9-47da-854e-a6de5a3f31da"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/e414f7c6-0607-4b70-92d1-f0d44c59456b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.8, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/118db8c5-d50e-40f0-bacc-d4410472ea6c"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1329, 18, 1.3544018058690745, 493.276899924756, 142, 7445, 158.0, 1153.0, 1459.5, 3276.600000000009, 5.141020235272273, 725.2769578380249, 3.7521964902575924], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 57, 0, 0.0, 2528.6666666666665, 1731, 8038, 2323.0, 4324.6, 5401.8, 8038.0, 0.2530780057453147, 304.53752977551534, 1.2443825770777925], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/9fc7333b-8e65-4dfb-82c7-9d60231955ec", 3, 0, 0.0, 1215.6666666666667, 268, 2612, 767.0, 2612.0, 2612.0, 2612.0, 0.027490905092231985, 0.0229180364391947, 0.01762925879938054], "isController": false}, {"data": ["deleteBook", 14, 2, 14.285714285714286, 736.2857142857144, 148, 2459, 630.0, 1719.0, 2459.0, 2459.0, 0.0730505927533812, 0.01438998841626315, 0.04915220547566372], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 2, 14.285714285714286, 736.2857142857144, 148, 2459, 630.0, 1719.0, 2459.0, 2459.0, 0.07262239467159115, 0.01430563912894625, 0.04886409172727178], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 17, 0, 0.0, 215.05882352941177, 143, 442, 147.0, 441.2, 442.0, 442.0, 0.09111421971390135, 0.03243013013254439, 0.051513450736685264], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 17, 0, 0.0, 147.9411764705882, 145, 156, 147.0, 153.6, 156.0, 156.0, 0.09111324304189601, 0.06771208784656531, 0.045734577073764215], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 17, 0, 0.0, 291.94117647058823, 143, 1456, 146.0, 1119.1999999999998, 1456.0, 1456.0, 0.09111519640684543, 1.5990486669042807, 0.05319414872947898], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a26f863a-8127-4295-a2a2-8b507b9cbbc5", 1, 0, 0.0, 499.0, 499, 499, 499.0, 499.0, 499.0, 499.0, 2.004008016032064, 0.36205222945891785, 1.3816695891783568], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 17, 0, 0.0, 264.2941176470589, 144, 1289, 147.0, 603.3999999999994, 1289.0, 1289.0, 0.09111568476116971, 4.845822923701333, 0.05310545367571392], "isController": false}, {"data": ["goToProfile", 14, 2, 14.285714285714286, 237.2142857142857, 147, 332, 241.5, 300.0, 332.0, 332.0, 0.07309407207075506, 0.14166565237764575, 0.04724397822318753], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 15, 0, 0.0, 166.06666666666663, 144, 434, 147.0, 263.60000000000014, 434.0, 434.0, 0.11752998973571424, 0.08734406463757668, 0.05899454562905968], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 15, 0, 0.0, 184.26666666666668, 143, 444, 145.0, 437.4, 444.0, 444.0, 0.11753183153770813, 0.04321743388834476, 0.06637181684622918], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 4, 0, 0.0, 1720.0, 1005, 2560, 1657.5, 2560.0, 2560.0, 2560.0, 0.03851597931691911, 11.324976770049975, 0.02196614445418043], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 4, 0, 0.0, 2055.5, 1010, 4874, 1169.0, 4874.0, 4874.0, 4874.0, 0.03758797936419933, 33.821729904526535, 0.02140018747004708], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 4, 0, 0.0, 363.25, 146, 441, 433.0, 441.0, 441.0, 441.0, 0.03922530031870557, 0.06941039470458446, 0.02171947781318951], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 12, 0, 0.0, 169.66666666666663, 144, 432, 146.0, 347.1000000000003, 432.0, 432.0, 0.07428178796263626, 0.055203555312076366, 0.03728597559843266], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 12, 0, 0.0, 265.4166666666667, 144, 440, 147.5, 438.2, 440.0, 440.0, 0.07441398983008805, 0.019911555872504032, 0.0424392285749721], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 12, 0, 0.0, 265.25, 144, 434, 147.5, 434.0, 434.0, 434.0, 0.07428178796263626, 0.020021263161804304, 0.04366956675147171], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 12, 0, 0.0, 216.91666666666669, 143, 439, 145.0, 437.2, 439.0, 439.0, 0.0744149127485148, 0.020057144451748127, 0.043820500378275805], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=aff099dd-96b1-4c2d-aee2-63c4de3ba518", 1, 0, 0.0, 538.0, 538, 538, 538.0, 538.0, 538.0, 538.0, 1.858736059479554, 0.3358068076208178, 1.2815113847583641], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 4, 0, 0.0, 216.5, 145, 425, 148.0, 425.0, 425.0, 425.0, 0.03933484772497075, 0.02923224523310814, 0.022087438908064628], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 15, 0, 0.0, 223.59999999999997, 143, 1312, 146.0, 614.2000000000004, 1312.0, 1312.0, 0.11753183153770813, 7.079923175808031, 0.06842250244857982], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 16, 0, 0.0, 869.6250000000001, 144, 1553, 1005.0, 1483.0, 1553.0, 1553.0, 0.08155816881521467, 45.87460821813242, 0.04356671713078362], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 15, 0, 0.0, 231.79999999999995, 142, 716, 146.0, 637.4000000000001, 716.0, 716.0, 0.11753275246035229, 2.333468944908481, 0.06853781665282392], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 16, 0, 0.0, 727.5, 145, 1269, 788.5, 1203.2, 1269.0, 1269.0, 0.08155775308390253, 14.99617299801203, 0.043646141298807214], "isController": false}, {"data": ["deleteBooks", 14, 2, 14.285714285714286, 512.5714285714287, 150, 849, 530.5, 769.0, 849.0, 849.0, 0.07270649944171795, 0.014322206642258056, 0.049387269221780786], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/9ee92291-97a8-49c2-ad07-4db4c972570b", 1, 0, 0.0, 261.0, 261, 261, 261.0, 261.0, 261.0, 261.0, 3.8314176245210727, 1.2235093390804597, 2.286129070881226], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 12, 0, 0.0, 485.08333333333337, 289, 866, 578.0, 782.0000000000002, 866.0, 866.0, 0.07408367751375178, 0.11481523067805086, 0.16661592706461947], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=96607798-dfb9-4675-8585-047391d17e21", 1, 0, 0.0, 849.0, 849, 849, 849.0, 849.0, 849.0, 849.0, 1.1778563015312131, 0.21279630447585396, 0.8120767078916372], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 516.8095238095239, 161, 952, 476.0, 880.4000000000001, 946.1999999999999, 952.0, 0.09128529698149951, 0.05607270683726874, 0.04127450439690847], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 16, 0, 0.0, 164.06249999999997, 145, 432, 146.0, 235.30000000000018, 432.0, 432.0, 0.08155484308338473, 0.06060862850239822, 0.040936708344589595], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 16, 0, 0.0, 273.125, 143, 449, 147.5, 444.8, 449.0, 449.0, 0.08155816881521467, 0.09838352346581439, 0.042232635756120684], "isController": false}, {"data": ["login", 21, 0, 0.0, 2568.333333333333, 1295, 6688, 2200.0, 4477.6, 6476.199999999997, 6688.0, 0.09174231767306533, 21.033402463172013, 0.16739645268499184], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 15, 0, 0.0, 168.20000000000002, 146, 434, 149.0, 266.0000000000001, 434.0, 434.0, 0.10955862482014127, 0.08869541013271201, 0.03894466741653459], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3324cab6-4602-4dba-aec6-4e00ff25046c", 3, 0, 0.0, 341.3333333333333, 235, 541, 248.0, 541.0, 541.0, 541.0, 0.01712397184819028, 0.02360677759670763, 0.010981192884418896], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8e62a346-a362-4202-9d72-ff68634e2370", 2, 0, 0.0, 243.0, 243, 243, 243.0, 243.0, 243.0, 243.0, 0.014585551552631963, 0.024670093055818902, 0.009066116760986566], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ad08ddba-4166-4d51-be94-faf909ada2f9", 3, 0, 0.0, 416.0, 243, 519, 486.0, 519.0, 519.0, 519.0, 0.0747328301322771, 0.03381465946740403, 0.047924373489774054], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e414f7c6-0607-4b70-92d1-f0d44c59456b", 1, 0, 0.0, 663.0, 663, 663, 663.0, 663.0, 663.0, 663.0, 1.5082956259426847, 0.2724948152337858, 1.039899132730015], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=118db8c5-d50e-40f0-bacc-d4410472ea6c", 1, 0, 0.0, 689.0, 689, 689, 689.0, 689.0, 689.0, 689.0, 1.4513788098693758, 0.2622119920174166, 1.000657656023222], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 16, 0, 0.0, 1072.0, 291, 1705, 1225.0, 1630.8000000000002, 1705.0, 1705.0, 0.08149461116883647, 60.982292191924905, 0.1702513153739584], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b12b01fd-69bf-4b0d-b3e6-e463a7d8c1db", 3, 0, 0.0, 319.6666666666667, 239, 473, 247.0, 473.0, 473.0, 473.0, 0.028830075534797904, 0.028914538646716254, 0.018488036719906203], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8741df47-cd22-4f27-b742-bdcf0c2dd797", 1, 0, 0.0, 460.0, 460, 460, 460.0, 460.0, 460.0, 460.0, 2.1739130434782608, 0.39274796195652173, 1.4988111413043477], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 17, 0, 0.0, 542.4705882352941, 289, 1613, 309.0, 1474.6, 1613.0, 1613.0, 0.09104151493080845, 6.539696945557174, 0.2033842758584679], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 8, 4, 50.0, 1403.875, 147, 5300, 660.5, 5300.0, 5300.0, 5300.0, 0.07507084811290657, 44.91546025467785, 0.10950886657095134], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=bbc5aa79-1461-478b-9f2c-8dd2f74eaa3e", 1, 0, 0.0, 469.0, 469, 469, 469.0, 469.0, 469.0, 469.0, 2.1321961620469083, 0.3852112206823028, 1.4700493070362475], "isController": false}, {"data": ["register", 23, 5, 21.73913043478261, 903.7826086956522, 206, 1976, 945.0, 1633.8000000000002, 1919.7999999999993, 1976.0, 0.09138152980627116, 0.02892920712617008, 0.04122877614306374], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/bbc5aa79-1461-478b-9f2c-8dd2f74eaa3e", 3, 0, 0.0, 409.33333333333337, 236, 752, 240.0, 752.0, 752.0, 752.0, 0.04513585893539554, 0.037627908441910156, 0.028944544955315503], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8741df47-cd22-4f27-b742-bdcf0c2dd797", 3, 0, 0.0, 337.0, 236, 528, 247.0, 528.0, 528.0, 528.0, 0.04072103377131068, 0.033947450354273, 0.026113423349440765], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 15, 0, 0.0, 459.4, 292, 1746, 297.0, 1136.4000000000003, 1746.0, 1746.0, 0.117394775149874, 9.532807315064098, 0.26202116383223506], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 19, 0, 0.0, 178.84210526315792, 146, 435, 149.0, 434.0, 435.0, 435.0, 0.10483568385971882, 0.08139098502780905, 0.037265809497009424], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/96607798-dfb9-4675-8585-047391d17e21", 3, 0, 0.0, 396.0, 266, 479, 443.0, 479.0, 479.0, 479.0, 0.03133846587763374, 0.026125589554889323, 0.020096607349914863], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 15, 0, 0.0, 1018.6666666666665, 291, 5102, 303.0, 3798.8000000000006, 5102.0, 5102.0, 0.06565930698790118, 21.021652148208375, 0.14318944050610194], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 15, 0, 0.0, 166.73333333333332, 145, 436, 147.0, 265.0000000000001, 436.0, 436.0, 0.07989517752708447, 0.059375224705186795, 0.04010363403214982], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 15, 0, 0.0, 204.73333333333335, 144, 441, 147.0, 441.0, 441.0, 441.0, 0.07989517752708447, 0.021378201799239396, 0.04556521843341536], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 15, 0, 0.0, 165.33333333333334, 144, 443, 146.0, 266.0000000000001, 443.0, 443.0, 0.0797702616464582, 0.021500578334396937, 0.04689618897574984], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 15, 0, 0.0, 242.26666666666668, 144, 584, 146.0, 582.8, 584.0, 584.0, 0.07977407980598944, 0.02150160744770809, 0.04697633801075354], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 150.5, 150, 151, 150.5, 151.0, 151.0, 151.0, 0.025844134027679065, 0.007622000465194413, 0.01597591488234458], "isController": false}, {"data": ["https://demoqa.com/books", 57, 0, 0.0, 1783.4561403508771, 1148, 7445, 1299.0, 3177.6000000000004, 4609.799999999998, 7445.0, 0.2470098803952158, 295.5096914814093, 0.48774802554602187], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 5, 21.73913043478261, 903.7826086956522, 206, 1976, 945.0, 1633.8000000000002, 1919.7999999999993, 1976.0, 0.09053549778778479, 0.02866137362031774, 0.04084707029097322], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 9, 0, 0.0, 177.55555555555554, 143, 433, 145.0, 433.0, 433.0, 433.0, 0.04975839534703717, 0.013411442495881111, 0.029301086322522863], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 9, 0, 0.0, 243.22222222222223, 144, 442, 146.0, 442.0, 442.0, 442.0, 0.049676824657367905, 0.013389456645931193, 0.029204539495835426], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 19, 0, 0.0, 235.3684210526316, 143, 996, 146.0, 436.0, 996.0, 996.0, 0.10519613542618277, 5.008738589333666, 0.06136801691443124], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 19, 0, 0.0, 236.78947368421055, 144, 1002, 147.0, 438.0, 1002.0, 1002.0, 0.10502517840461227, 1.6521276753782288, 0.061370849778065215], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 19, 0, 0.0, 177.42105263157896, 144, 441, 146.0, 435.0, 441.0, 441.0, 0.1051943881562192, 0.07817668885437774, 0.05280265186747722], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 9, 0, 0.0, 241.0, 144, 434, 145.0, 434.0, 434.0, 434.0, 0.049758670448325625, 0.01331433174105588, 0.028377991740060705], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 19, 0, 0.0, 206.21052631578948, 143, 436, 146.0, 432.0, 436.0, 436.0, 0.10519555299641228, 0.03646375459538468, 0.059529350251362], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 9, 0, 0.0, 211.66666666666666, 145, 444, 147.0, 444.0, 444.0, 444.0, 0.049756744803184434, 0.036977424604710304, 0.024975553543785937], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9fc7333b-8e65-4dfb-82c7-9d60231955ec", 1, 0, 0.0, 668.0, 668, 668, 668.0, 668.0, 668.0, 668.0, 1.4970059880239521, 0.27045518338323354, 1.0321154565868262], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ad08ddba-4166-4d51-be94-faf909ada2f9", 1, 0, 0.0, 410.0, 410, 410, 410.0, 410.0, 410.0, 410.0, 2.4390243902439024, 0.4406440548780488, 1.681592987804878], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 9, 0, 0.0, 160.33333333333334, 145, 255, 149.0, 255.0, 255.0, 255.0, 0.04874508487060888, 0.038367713286826914, 0.01732735438759925], "isController": false}, {"data": ["deleteAccount", 13, 2, 15.384615384615385, 496.9230769230769, 147, 767, 486.0, 761.0, 767.0, 767.0, 0.07114944667622623, 0.013805515381963068, 0.04841818189903346], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 1134.0, 818, 1750, 1068.0, 1668.4, 1745.1, 1750.0, 0.09084105842810362, 0.047017344694233326, 0.04178333839808282], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 9, 0, 0.0, 488.1111111111111, 292, 878, 300.0, 878.0, 878.0, 878.0, 0.04963545515712379, 0.0769252610687065, 0.11163130197935164], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a26f863a-8127-4295-a2a2-8b507b9cbbc5", 3, 0, 0.0, 744.3333333333334, 236, 1523, 474.0, 1523.0, 1523.0, 1523.0, 0.0469388074413656, 0.030177130435122747, 0.030100732636552816], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/aff099dd-96b1-4c2d-aee2-63c4de3ba518", 3, 0, 0.0, 428.0, 238, 699, 347.0, 699.0, 699.0, 699.0, 0.034440005510400884, 0.028711215531294482, 0.022085550408688065], "isController": false}, {"data": ["addBook", 61, 5, 8.19672131147541, 1500.8360655737704, 736, 5656, 1166.0, 2266.0000000000005, 3545.2, 5656.0, 0.27480324538127826, 92.67563035106114, 0.998216277756254], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/c09d47fb-4783-489d-a854-9b0dddefde3c", 1, 0, 0.0, 241.0, 241, 241, 241.0, 241.0, 241.0, 241.0, 4.149377593360996, 1.3250453838174274, 2.4758493257261414], "isController": false}, {"data": ["https://demoqa.com/books-0", 57, 0, 0.0, 273.84210526315786, 144, 605, 149.0, 590.2, 594.1, 605.0, 0.2502546450774472, 0.1859802586952513, 0.12097270440755506], "isController": false}, {"data": ["https://demoqa.com/books-3", 57, 0, 0.0, 960.9122807017544, 712, 2898, 737.0, 1187.0000000000002, 2774.8, 2898.0, 0.25000657912050317, 73.51023526112529, 0.12573573071001867], "isController": false}, {"data": ["https://demoqa.com/books-1", 57, 0, 0.0, 230.89473684210523, 143, 581, 148.0, 437.2, 443.1, 581.0, 0.25047458342121914, 0.4432226026945792, 0.1218128345153976], "isController": false}, {"data": ["https://demoqa.com/books-2", 57, 0, 0.0, 1472.947368421053, 1000, 7019, 1137.0, 2360.600000000002, 4457.5999999999985, 7019.0, 0.24768716676298944, 222.86934804093573, 0.12432734737907869], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 15, 0, 0.0, 151.93333333333337, 144, 194, 148.0, 173.60000000000002, 194.0, 194.0, 0.06660598121711331, 0.049759351202237956, 0.02367634488577074], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 179, 5, 2.793296089385475, 226.7318435754191, 144, 2648, 150.0, 351.0, 434.0, 1719.1999999999869, 0.7543321421347179, 1.6127874376833153, 0.3637499420554919], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 15, 0, 0.0, 168.26666666666665, 146, 356, 150.0, 272.6, 356.0, 356.0, 0.08033203909492569, 0.06221026074441023, 0.028555529522024368], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 17, 0, 0.0, 166.76470588235293, 146, 439, 149.0, 217.3999999999998, 439.0, 439.0, 0.09319102515609497, 0.07562670107882316, 0.033126497223455634], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b12b01fd-69bf-4b0d-b3e6-e463a7d8c1db", 1, 0, 0.0, 543.0, 543, 543, 543.0, 543.0, 543.0, 543.0, 1.8416206261510129, 0.3327146639042357, 1.2697110957642725], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 15, 0, 0.0, 411.8666666666667, 292, 1019, 296.0, 845.0000000000001, 1019.0, 1019.0, 0.07970667941973537, 0.12352978538976567, 0.17926219014028374], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 19, 0, 0.0, 476.10526315789474, 290, 1150, 299.0, 872.0, 1150.0, 1150.0, 0.10493932849876006, 6.76165042293311, 0.23459786662487506], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/06495723-6fce-421d-a235-c5b82bda6699", 1, 0, 0.0, 397.0, 397, 397, 397.0, 397.0, 397.0, 397.0, 2.5188916876574305, 0.8043726385390427, 1.5029715050377832], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3324cab6-4602-4dba-aec6-4e00ff25046c", 1, 0, 0.0, 564.0, 564, 564, 564.0, 564.0, 564.0, 564.0, 1.7730496453900708, 0.32032635195035464, 1.2224346187943265], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a0551db8-0b49-429c-9121-0b5648e3c5aa", 1, 0, 0.0, 243.0, 243, 243, 243.0, 243.0, 243.0, 243.0, 4.11522633744856, 1.3141396604938271, 2.455471965020576], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8e62a346-a362-4202-9d72-ff68634e2370", 1, 0, 0.0, 523.0, 523, 523, 523.0, 523.0, 523.0, 523.0, 1.9120458891013383, 0.34543797801147225, 1.3182660133843211], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 12, 0, 0.0, 172.58333333333331, 146, 434, 149.0, 349.4000000000003, 434.0, 434.0, 0.0720193011727143, 0.05971131513245549, 0.02560061096373828], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 16, 0, 0.0, 149.18750000000003, 146, 155, 149.0, 152.9, 155.0, 155.0, 0.08253378726916331, 0.06407652429588362, 0.029338182193335394], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/74d2aca5-cae9-47da-854e-a6de5a3f31da", 1, 0, 0.0, 292.0, 292, 292, 292.0, 292.0, 292.0, 292.0, 3.4246575342465753, 1.0936162243150687, 2.043423587328767], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e414f7c6-0607-4b70-92d1-f0d44c59456b", 3, 0, 0.0, 343.6666666666667, 243, 508, 280.0, 508.0, 508.0, 508.0, 0.01846256100337865, 0.0254521308103218, 0.01183959803927602], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 15, 0, 0.0, 221.06666666666666, 144, 434, 147.0, 432.2, 434.0, 434.0, 0.06578456869443945, 0.048888727320769945, 0.033020769832951054], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 15, 0, 0.0, 261.5333333333333, 143, 446, 149.0, 440.6, 446.0, 446.0, 0.06570244675911731, 0.04389573623971757, 0.035999465620099695], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 15, 0, 0.0, 795.2666666666669, 142, 4672, 148.0, 3365.8000000000006, 4672.0, 4672.0, 0.06570129562954981, 15.777823951188317, 0.03711952105945529], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 15, 0, 0.0, 448.53333333333325, 143, 2262, 147.0, 1506.0000000000005, 2262.0, 2262.0, 0.06578514571409776, 5.17114074183716, 0.03723113747999035], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/118db8c5-d50e-40f0-bacc-d4410472ea6c", 3, 0, 0.0, 348.3333333333333, 256, 457, 332.0, 457.0, 457.0, 457.0, 0.037488753373987806, 0.024540977550484854, 0.024040639370688795], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 5, 27.77777777777778, 0.3762227238525207], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 11.11111111111111, 0.1504890895410083], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 2, 11.11111111111111, 0.1504890895410083], "isController": false}, {"data": ["401/Unauthorized", 9, 50.0, 0.6772009029345373], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1329, 18, "401/Unauthorized", 9, "406/Not Acceptable", 5, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 8, 4, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 5, "406/Not Acceptable", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 179, 5, "401/Unauthorized", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
