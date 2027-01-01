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

    var data = {"OkPercent": 98.30383480825958, "KoPercent": 1.696165191740413};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8270082226438963, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.47413793103448276, 500, 1500, "see books"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=efdc3ba4-d008-4e67-9681-b371d04c10f1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=208f036f-a5fe-466d-8418-faaa417c6c0f"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/519e6e23-8303-4362-94bd-eeff7050465f"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.8666666666666667, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5e379b8c-5baf-4627-95b9-993546f98acc"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/7724b936-81d2-4bda-ae15-2f5965d1833b"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7631578947368421, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/92652788-ad49-4fb4-9dd5-72a51f92c7a9"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7a2e6a3f-381a-4301-8c11-8f1edde07b46"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=46e95ee8-e870-4d5b-b66a-051d1e53edfb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/025d769e-cf16-425c-beee-6f04c9bfee40"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.9047619047619048, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/7a2e6a3f-381a-4301-8c11-8f1edde07b46"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.09523809523809523, 500, 1500, "login"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=be3e9f69-ee09-4b92-88c1-80fe1e235c2f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ace39a56-af24-4cf9-af0f-4b20b5e4dde8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/efdc3ba4-d008-4e67-9681-b371d04c10f1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.3, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=519e6e23-8303-4362-94bd-eeff7050465f"], "isController": false}, {"data": [0.34, 500, 1500, "register"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/208f036f-a5fe-466d-8418-faaa417c6c0f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/5e379b8c-5baf-4627-95b9-993546f98acc"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.34, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/93132ca1-b22a-431b-b04b-2662c103d03c"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.47619047619047616, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.4426229508196721, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8bb99065-bc9a-4dcb-be91-215c4a72f390"], "isController": false}, {"data": [0.9913793103448276, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/46e95ee8-e870-4d5b-b66a-051d1e53edfb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=025d769e-cf16-425c-beee-6f04c9bfee40"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/8ca10c33-a5c1-4654-9e3d-cfb3fdcfb979"], "isController": false}, {"data": [0.8189655172413793, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=92652788-ad49-4fb4-9dd5-72a51f92c7a9"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9555555555555556, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8ca10c33-a5c1-4654-9e3d-cfb3fdcfb979"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/12bb7214-8c64-4b2a-b2ea-63ea60fbb83f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/8bb99065-bc9a-4dcb-be91-215c4a72f390"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/be3e9f69-ee09-4b92-88c1-80fe1e235c2f"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=93132ca1-b22a-431b-b04b-2662c103d03c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ace39a56-af24-4cf9-af0f-4b20b5e4dde8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1356, 23, 1.696165191740413, 260.31268436578125, 77, 2313, 86.0, 641.0, 801.0, 1195.780000000003, 5.363902832662845, 751.1654423835349, 3.9252789867326476], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 58, 0, 0.0, 1171.4827586206895, 944, 1800, 1123.0, 1382.1, 1502.25, 1800.0, 0.25754998912073324, 309.91838138851637, 1.2663712843973551], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=efdc3ba4-d008-4e67-9681-b371d04c10f1", 1, 0, 0.0, 519.0, 519, 519, 519.0, 519.0, 519.0, 519.0, 1.9267822736030829, 0.3481003131021195, 1.3284260597302504], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=208f036f-a5fe-466d-8418-faaa417c6c0f", 1, 0, 0.0, 594.0, 594, 594, 594.0, 594.0, 594.0, 594.0, 1.6835016835016834, 0.3041482533670034, 1.1606954966329968], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/519e6e23-8303-4362-94bd-eeff7050465f", 3, 0, 0.0, 1134.3333333333333, 220, 1711, 1472.0, 1711.0, 1711.0, 1711.0, 0.01567078808393274, 0.02160344646336431, 0.010049300952261557], "isController": false}, {"data": ["deleteBook", 15, 2, 13.333333333333334, 471.26666666666665, 82, 864, 445.0, 852.0, 864.0, 864.0, 0.08218637678618392, 0.0161001827961997, 0.0553366867658017], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 2, 13.333333333333334, 471.26666666666665, 82, 864, 445.0, 852.0, 864.0, 864.0, 0.0823583025404791, 0.016133862782832138, 0.05545244562979394], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 21, 0, 0.0, 101.85714285714285, 77, 239, 80.0, 235.8, 238.7, 239.0, 0.11292143894176479, 0.03021530690433941, 0.06440050814647524], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 21, 0, 0.0, 88.71428571428574, 78, 235, 81.0, 98.80000000000001, 221.7999999999998, 235.0, 0.11292143894176479, 0.08391915530730763, 0.056681269156315536], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 21, 0, 0.0, 124.71428571428572, 78, 241, 81.0, 239.0, 240.8, 241.0, 0.1129220461474762, 0.030436020250686945, 0.06649608772160952], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 21, 0, 0.0, 102.1904761904762, 77, 241, 80.0, 237.6, 240.8, 241.0, 0.1129220461474762, 0.030436020250686945, 0.06638581228591862], "isController": false}, {"data": ["goToProfile", 15, 2, 13.333333333333334, 199.4, 78, 303, 183.0, 301.8, 303.0, 303.0, 0.08263552225650066, 0.18052848859629791, 0.05341181412516527], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 14, 0, 0.0, 81.21428571428572, 79, 83, 81.5, 82.5, 83.0, 83.0, 0.11373144755761716, 0.08452112460092448, 0.057087855512319555], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 14, 0, 0.0, 91.0, 78, 234, 80.0, 158.0, 234.0, 234.0, 0.11373144755761716, 0.03043204749100303, 0.06486246618520354], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 6, 0, 0.0, 514.8333333333334, 389, 643, 550.0, 643.0, 643.0, 643.0, 0.036786344908769864, 10.816406824786638, 0.020979712330782812], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5e379b8c-5baf-4627-95b9-993546f98acc", 1, 0, 0.0, 818.0, 818, 818, 818.0, 818.0, 818.0, 818.0, 1.2224938875305624, 0.2208607121026895, 0.8428522310513448], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 6, 0, 0.0, 615.1666666666667, 543, 717, 594.5, 717.0, 717.0, 717.0, 0.03671858266270922, 33.039445224289345, 0.020905208683944798], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 6, 0, 0.0, 162.33333333333331, 79, 245, 165.5, 245.0, 245.0, 245.0, 0.036820432885555955, 0.06515490662951894, 0.02038787641221702], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 11, 0, 0.0, 80.18181818181817, 78, 82, 81.0, 81.8, 82.0, 82.0, 0.052345058626465664, 0.03890096642064489, 0.026274765755862645], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 11, 0, 0.0, 107.72727272727273, 77, 235, 81.0, 234.8, 235.0, 235.0, 0.052345058626465664, 0.021153649402314602, 0.02945338969944419], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 11, 0, 0.0, 164.27272727272728, 77, 700, 80.0, 607.6000000000004, 700.0, 700.0, 0.05230622919638612, 4.291474418984784, 0.03034169935805991], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 11, 0, 0.0, 172.36363636363637, 78, 545, 80.0, 500.8000000000002, 545.0, 545.0, 0.052345805911269104, 1.412044844295021, 0.03041577589570812], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 6, 0, 0.0, 85.0, 79, 107, 81.0, 107.0, 107.0, 107.0, 0.03685548962517967, 0.027389675395275127, 0.020695221225076475], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7724b936-81d2-4bda-ae15-2f5965d1833b", 1, 0, 0.0, 229.0, 229, 229, 229.0, 229.0, 229.0, 229.0, 4.366812227074235, 1.394480076419214, 2.605588155021834], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 19, 0, 0.0, 416.1578947368422, 78, 804, 539.0, 720.0, 804.0, 804.0, 0.10152609755054931, 48.09367844747894, 0.055094188833197964], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 14, 0, 0.0, 103.07142857142857, 79, 238, 81.0, 236.0, 238.0, 238.0, 0.11373052364782531, 0.030653930201952916, 0.0668611086288973], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 19, 0, 0.0, 336.2631578947368, 78, 637, 385.0, 636.0, 637.0, 637.0, 0.10143937128945457, 15.711131703006876, 0.055146187814995945], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 14, 0, 0.0, 113.92857142857143, 79, 241, 80.5, 239.5, 241.0, 241.0, 0.11373329542223486, 0.03065467728177424, 0.06697380580039806], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/92652788-ad49-4fb4-9dd5-72a51f92c7a9", 3, 0, 0.0, 556.3333333333334, 183, 1026, 460.0, 1026.0, 1026.0, 1026.0, 0.018593120545398203, 0.025632117678958784, 0.011923322745584134], "isController": false}, {"data": ["deleteBooks", 15, 2, 13.333333333333334, 395.26666666666665, 79, 818, 402.0, 684.8000000000001, 818.0, 818.0, 0.08250325887872571, 0.01616225950300037, 0.056097918992800214], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7a2e6a3f-381a-4301-8c11-8f1edde07b46", 1, 0, 0.0, 596.0, 596, 596, 596.0, 596.0, 596.0, 596.0, 1.6778523489932886, 0.3031276216442953, 1.1568005453020134], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=46e95ee8-e870-4d5b-b66a-051d1e53edfb", 1, 0, 0.0, 174.0, 174, 174, 174.0, 174.0, 174.0, 174.0, 5.747126436781609, 1.038299209770115, 3.9623742816091956], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/025d769e-cf16-425c-beee-6f04c9bfee40", 3, 0, 0.0, 256.3333333333333, 178, 412, 179.0, 412.0, 412.0, 412.0, 0.022826880934989042, 0.026980600480125395, 0.014638331849586073], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 11, 0, 0.0, 310.63636363636357, 159, 779, 316.0, 704.4000000000003, 779.0, 779.0, 0.05228584194465306, 5.760215717718245, 0.11637591827009915], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 391.95238095238096, 85, 1460, 313.0, 734.6000000000001, 1390.8999999999992, 1460.0, 0.08798833526069687, 0.05404752234275227, 0.039783788306350244], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 19, 0, 0.0, 89.36842105263158, 79, 242, 81.0, 83.0, 242.0, 242.0, 0.10152338511025974, 0.07544853131729264, 0.050959980416673344], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7a2e6a3f-381a-4301-8c11-8f1edde07b46", 3, 0, 0.0, 453.33333333333337, 176, 883, 301.0, 883.0, 883.0, 883.0, 0.017038871345162094, 0.023489459683190585, 0.01092661997069314], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 19, 0, 0.0, 105.84210526315789, 79, 241, 80.0, 240.0, 241.0, 241.0, 0.10152501255704102, 0.10742156190888398, 0.053413344394216286], "isController": false}, {"data": ["login", 21, 0, 0.0, 2026.904761904762, 1168, 3436, 1958.0, 2939.8, 3386.5999999999995, 3436.0, 0.08992497687643453, 30.85987346806379, 0.1782817866058888], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=be3e9f69-ee09-4b92-88c1-80fe1e235c2f", 1, 0, 0.0, 536.0, 536, 536, 536.0, 536.0, 536.0, 536.0, 1.8656716417910448, 0.3370598180970149, 1.2862931436567164], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ace39a56-af24-4cf9-af0f-4b20b5e4dde8", 3, 0, 0.0, 246.0, 172, 384, 182.0, 384.0, 384.0, 384.0, 0.07905971643915037, 0.0350003952985822, 0.05069910201338745], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 14, 0, 0.0, 82.85714285714288, 80, 88, 82.5, 87.0, 88.0, 88.0, 0.10492550289294601, 0.08494457216626196, 0.0372977373564769], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 19, 0, 0.0, 516.421052631579, 161, 888, 640.0, 804.0, 888.0, 888.0, 0.1013938992891754, 63.91777917842925, 0.21438326660458512], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/efdc3ba4-d008-4e67-9681-b371d04c10f1", 3, 0, 0.0, 299.0, 177, 524, 196.0, 524.0, 524.0, 524.0, 0.046534714897313395, 0.03022029824874356, 0.029841597769436], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 21, 0, 0.0, 244.99999999999997, 159, 475, 188.0, 323.8, 459.89999999999975, 475.0, 0.11287288363343187, 0.17493092414673475, 0.25385376074979843], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 4, 40.0, 455.0, 77, 800, 636.0, 799.7, 800.0, 800.0, 0.061166568800156584, 43.912435469269916, 0.09896559686337836], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=519e6e23-8303-4362-94bd-eeff7050465f", 1, 0, 0.0, 402.0, 402, 402, 402.0, 402.0, 402.0, 402.0, 2.487562189054726, 0.4494130907960199, 1.7150575248756217], "isController": false}, {"data": ["register", 25, 9, 36.0, 661.12, 99, 1475, 683.0, 1165.8, 1385.2999999999997, 1475.0, 0.10200792397553442, 0.03178184381362744, 0.04602310632489932], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/208f036f-a5fe-466d-8418-faaa417c6c0f", 3, 0, 0.0, 290.0, 178, 505, 187.0, 505.0, 505.0, 505.0, 0.037837224261228194, 0.031543337022462696, 0.024264105401894383], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 19, 0, 0.0, 92.10526315789474, 79, 236, 83.0, 105.0, 236.0, 236.0, 0.09626150704988878, 0.07473427549283358, 0.03421795758414016], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 14, 0, 0.0, 208.0, 160, 322, 164.5, 321.5, 322.0, 322.0, 0.11365481409319694, 0.17614276363857767, 0.25561234068030525], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 17, 0, 0.0, 295.3529411764706, 159, 834, 315.0, 434.7999999999996, 834.0, 834.0, 0.08936080740117747, 6.41896830976661, 0.19962962080792682], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5e379b8c-5baf-4627-95b9-993546f98acc", 3, 0, 0.0, 293.3333333333333, 215, 391, 274.0, 391.0, 391.0, 391.0, 0.021212956874058678, 0.025072996878159847, 0.013603361016242054], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 8, 0, 0.0, 81.25, 80, 82, 81.5, 82.0, 82.0, 82.0, 0.046355044877477825, 0.034449403468516236, 0.023268059635765236], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 8, 0, 0.0, 118.74999999999999, 78, 239, 80.5, 239.0, 239.0, 239.0, 0.046355044877477825, 0.021106484056761753, 0.02595022409767008], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 8, 0, 0.0, 178.75, 79, 703, 81.5, 703.0, 703.0, 703.0, 0.04635531347780739, 5.2247564987976585, 0.026753896743539226], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 8, 0, 0.0, 158.0, 78, 545, 81.0, 545.0, 545.0, 545.0, 0.046355044877477825, 1.7146726573319195, 0.026799010319791868], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 80.5, 79, 82, 80.5, 82.0, 82.0, 82.0, 0.03545282115824367, 0.010455812490028894, 0.02191565995426586], "isController": false}, {"data": ["https://demoqa.com/books", 58, 0, 0.0, 769.8103448275862, 617, 1471, 645.5, 1040.6, 1093.9499999999998, 1471.0, 0.24937012545897005, 298.3333651316072, 0.49240858757620837], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 25, 9, 36.0, 661.12, 99, 1475, 683.0, 1165.8, 1385.2999999999997, 1475.0, 0.10541228854294918, 0.03284251614916261, 0.0475590598699634], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 10, 0, 0.0, 143.10000000000002, 78, 242, 81.5, 241.7, 242.0, 242.0, 0.04885245581295372, 0.013167263480835181, 0.028767608257042082], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 10, 0, 0.0, 111.3, 78, 239, 79.5, 239.0, 239.0, 239.0, 0.04889067068222042, 0.013177563582317222, 0.028742366944039737], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/93132ca1-b22a-431b-b04b-2662c103d03c", 3, 0, 0.0, 291.3333333333333, 175, 423, 276.0, 423.0, 423.0, 423.0, 0.02020555787545294, 0.0278549927091612, 0.012957340174037206], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 19, 0, 0.0, 152.5263157894737, 78, 696, 80.0, 534.0, 696.0, 696.0, 0.09244032733606437, 8.777868554111649, 0.05350858174644105], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 19, 0, 0.0, 147.5263157894737, 77, 591, 80.0, 539.0, 591.0, 591.0, 0.09243942784859394, 2.8833727619927996, 0.05359833396175927], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 19, 0, 0.0, 97.68421052631578, 78, 235, 82.0, 232.0, 235.0, 235.0, 0.09243583007375407, 0.06869498699817074, 0.046398453767489835], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 10, 0, 0.0, 95.2, 77, 242, 78.5, 225.90000000000006, 242.0, 242.0, 0.04889067068222042, 0.01308207399114101, 0.027882960623453832], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 19, 0, 0.0, 106.1578947368421, 77, 266, 80.0, 238.0, 266.0, 266.0, 0.09243897811142303, 0.03934928128694518, 0.05190190156708394], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 10, 0, 0.0, 96.1, 79, 242, 80.0, 225.90000000000006, 242.0, 242.0, 0.04889019262735895, 0.03633343416935563, 0.024540584971154786], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 10, 0, 0.0, 113.9, 81, 241, 83.0, 240.4, 241.0, 241.0, 0.05046274335657983, 0.03971969838418296, 0.01793792830253424], "isController": false}, {"data": ["deleteAccount", 15, 2, 13.333333333333334, 530.2, 77, 1472, 438.0, 1131.8000000000002, 1472.0, 1472.0, 0.08309190518659672, 0.015974635157292978, 0.05654685448668591], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 1033.0, 785, 1669, 933.0, 1439.8000000000002, 1648.0999999999997, 1669.0, 0.09034861659058739, 0.04676246757130012, 0.04155683438883463], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 10, 0, 0.0, 241.2, 159, 481, 163.0, 465.20000000000005, 481.0, 481.0, 0.0488328938372888, 0.07568144777322004, 0.10982632276101181], "isController": false}, {"data": ["addBook", 61, 6, 9.836065573770492, 820.0327868852463, 407, 2391, 693.0, 1239.0, 1337.9999999999998, 2391.0, 0.29171249581559944, 86.90859849481134, 1.0624127627205777], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8bb99065-bc9a-4dcb-be91-215c4a72f390", 1, 0, 0.0, 395.0, 395, 395, 395.0, 395.0, 395.0, 395.0, 2.5316455696202533, 0.4573773734177215, 1.7454509493670884], "isController": false}, {"data": ["https://demoqa.com/books-0", 58, 0, 0.0, 145.31034482758628, 78, 613, 82.0, 325.3, 335.05, 613.0, 0.2503971817365477, 0.18608618681788353, 0.12104160640585065], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/46e95ee8-e870-4d5b-b66a-051d1e53edfb", 3, 0, 0.0, 475.66666666666663, 219, 905, 303.0, 905.0, 905.0, 905.0, 0.07937557878026194, 0.03731065617145125, 0.050901656965207036], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=025d769e-cf16-425c-beee-6f04c9bfee40", 1, 0, 0.0, 386.0, 386, 386, 386.0, 386.0, 386.0, 386.0, 2.5906735751295336, 0.4680416126943005, 1.7861479922279793], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8ca10c33-a5c1-4654-9e3d-cfb3fdcfb979", 3, 0, 0.0, 578.3333333333334, 174, 1123, 438.0, 1123.0, 1123.0, 1123.0, 0.09218005838070364, 0.04170907589491473, 0.05911286295897987], "isController": false}, {"data": ["https://demoqa.com/books-3", 58, 0, 0.0, 459.2586206896552, 383, 634, 401.0, 564.2, 614.0, 634.0, 0.25048693796993293, 73.65147671227257, 0.12597731743605026], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=92652788-ad49-4fb4-9dd5-72a51f92c7a9", 1, 0, 0.0, 561.0, 561, 561, 561.0, 561.0, 561.0, 561.0, 1.7825311942959001, 0.32203932709447414, 1.2289717023172904], "isController": false}, {"data": ["https://demoqa.com/books-1", 58, 0, 0.0, 120.55172413793105, 77, 335, 82.0, 241.1, 287.2499999999999, 335.0, 0.25100727488325997, 0.44416521688326865, 0.12207189735533543], "isController": false}, {"data": ["https://demoqa.com/books-2", 58, 0, 0.0, 618.6724137931035, 536, 963, 557.0, 749.1, 831.5499999999996, 963.0, 0.25006467189790466, 225.00863134054066, 0.12552074351125292], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 17, 0, 0.0, 91.88235294117646, 80, 244, 83.0, 116.79999999999988, 244.0, 244.0, 0.09173272322078987, 0.0685307942030315, 0.03260811645739015], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 180, 6, 3.3333333333333335, 145.72222222222223, 79, 1905, 84.0, 229.70000000000002, 313.94999999999976, 1153.319999999998, 0.7679705099324187, 1.6146296648875351, 0.3700024585722575], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8ca10c33-a5c1-4654-9e3d-cfb3fdcfb979", 1, 0, 0.0, 190.0, 190, 190, 190.0, 190.0, 190.0, 190.0, 5.263157894736842, 0.9508634868421052, 3.6287006578947367], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 8, 0, 0.0, 102.87500000000001, 81, 238, 83.0, 238.0, 238.0, 238.0, 0.04948320972839903, 0.03832049347130902, 0.017589734708141843], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/12bb7214-8c64-4b2a-b2ea-63ea60fbb83f", 1, 0, 0.0, 181.0, 181, 181, 181.0, 181.0, 181.0, 181.0, 5.524861878453039, 1.7642869475138123, 3.296572859116022], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 21, 0, 0.0, 83.6190476190476, 80, 104, 83.0, 87.2, 102.39999999999998, 104.0, 0.10862368617065297, 0.08815066719512953, 0.0386123259434743], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8bb99065-bc9a-4dcb-be91-215c4a72f390", 3, 0, 0.0, 970.0, 180, 2313, 417.0, 2313.0, 2313.0, 2313.0, 0.02014734424423954, 0.0238134788251412, 0.012920009167041632], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/be3e9f69-ee09-4b92-88c1-80fe1e235c2f", 3, 0, 0.0, 364.3333333333333, 188, 581, 324.0, 581.0, 581.0, 581.0, 0.025216229165090653, 0.025290104836472753, 0.016170563624748887], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 8, 0, 0.0, 280.125, 159, 785, 167.0, 785.0, 785.0, 785.0, 0.04633276189593662, 6.991592277848886, 0.10272163349047862], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 19, 0, 0.0, 269.9473684210526, 159, 776, 165.0, 772.0, 776.0, 776.0, 0.09239896902202986, 11.7640518999538, 0.20531890561931626], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=93132ca1-b22a-431b-b04b-2662c103d03c", 1, 0, 0.0, 410.0, 410, 410, 410.0, 410.0, 410.0, 410.0, 2.4390243902439024, 0.4406440548780488, 1.681592987804878], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 11, 0, 0.0, 98.54545454545455, 79, 235, 82.0, 209.2000000000001, 235.0, 235.0, 0.05264492909685231, 0.043647992971901965, 0.01871362713989672], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ace39a56-af24-4cf9-af0f-4b20b5e4dde8", 1, 0, 0.0, 187.0, 187, 187, 187.0, 187.0, 187.0, 187.0, 5.347593582887701, 0.9661179812834224, 3.6869151069518717], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 19, 0, 0.0, 90.8421052631579, 80, 234, 83.0, 85.0, 234.0, 234.0, 0.09874592673052236, 0.07666309741285672, 0.03510109114249037], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 17, 0, 0.0, 90.47058823529412, 78, 241, 82.0, 113.79999999999988, 241.0, 241.0, 0.08946991705612396, 0.06649082703096712, 0.04490970445981222], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 17, 0, 0.0, 117.05882352941178, 78, 250, 80.0, 243.6, 250.0, 250.0, 0.08939981173451411, 0.031819923799807526, 0.05054417205256709], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 17, 0, 0.0, 172.05882352941174, 78, 556, 82.0, 304.7999999999998, 556.0, 556.0, 0.08947132970184996, 4.758370873463856, 0.052147065208810295], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 17, 0, 0.0, 176.94117647058826, 77, 593, 82.0, 320.19999999999976, 593.0, 593.0, 0.08947085881498479, 1.5701909577855435, 0.05223416464480069], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 9, 39.130434782608695, 0.6637168141592921], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 8.695652173913043, 0.14749262536873156], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 2, 8.695652173913043, 0.14749262536873156], "isController": false}, {"data": ["401/Unauthorized", 10, 43.47826086956522, 0.7374631268436578], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1356, 23, "401/Unauthorized", 10, "406/Not Acceptable", 9, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 4, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 25, 9, "406/Not Acceptable", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 180, 6, "401/Unauthorized", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
